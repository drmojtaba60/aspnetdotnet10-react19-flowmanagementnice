namespace ProcessFlow.Domain;

public sealed class ProcessDefinition
{
    private readonly List<ProcessNode> _nodes = [];
    private readonly List<ProcessTransition> _transitions = [];

    private ProcessDefinition() { }

    public ProcessDefinition(Guid id, string name)
    {
        Id = id == Guid.Empty ? Guid.NewGuid() : id;
        Rename(name);
    }

    public Guid Id { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public DateTimeOffset CreatedAt { get; private set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset UpdatedAt { get; private set; }
    public Guid? AssignedUserId { get; private set; }
    public IReadOnlyCollection<ProcessNode> Nodes => _nodes.AsReadOnly();
    public IReadOnlyCollection<ProcessTransition> Transitions => _transitions.AsReadOnly();

    public void Rename(string name)
    {
        if (string.IsNullOrWhiteSpace(name) || name.Trim().Length > 160)
            throw new DomainException("نام فرآیند باید بین ۱ تا ۱۶۰ نویسه باشد.");
        Name = name.Trim();
        Touch();
    }

    public void AssignTo(Guid? userId)
    {
        AssignedUserId = userId;
        Touch();
    }

    public void ReplaceGraph(IEnumerable<ProcessNode> nodes, IEnumerable<ProcessTransition> transitions)
    {
        ArgumentNullException.ThrowIfNull(nodes);
        ArgumentNullException.ThrowIfNull(transitions);
        var nodeList = nodes.ToList();
        var transitionList = transitions.ToList();
        if (nodeList.Count > 500) throw new DomainException("هر فرآیند حداکثر می‌تواند ۵۰۰ گره داشته باشد.");
        if (nodeList.Any(n => n.Id == Guid.Empty || string.IsNullOrWhiteSpace(n.Kind) || string.IsNullOrWhiteSpace(n.Title)))
            throw new DomainException("شناسه، نوع و عنوان تمام گره‌ها الزامی است.");
        if (nodeList.Any(n => n.Title.Trim().Length > 200 || !double.IsFinite(n.X) || !double.IsFinite(n.Y)))
            throw new DomainException("عنوان گره یا مختصات آن معتبر نیست.");
        if (nodeList.Select(n => n.Id).Distinct().Count() != nodeList.Count)
            throw new DomainException("شناسه گره‌ها باید یکتا باشد.");
        var nodeIds = nodeList.Select(n => n.Id).ToHashSet();
        if (transitionList.Count > 2000) throw new DomainException("تعداد اتصال‌ها بیش از حد مجاز است.");
        if (transitionList.Any(e => e.Id == Guid.Empty || e.SourceId == e.TargetId || !nodeIds.Contains(e.SourceId) || !nodeIds.Contains(e.TargetId)))
            throw new DomainException("هر اتصال باید شناسه یکتا و مبدأ و مقصد معتبر داشته باشد.");
        if (transitionList.Select(e => e.Id).Distinct().Count() != transitionList.Count)
            throw new DomainException("شناسه اتصال‌ها باید یکتا باشد.");
        _nodes.Clear(); _nodes.AddRange(nodeList);
        _transitions.Clear(); _transitions.AddRange(transitionList);
        Touch();
    }

    public ProcessDefinition Duplicate(Guid newId, string? name = null)
    {
        var copy = new ProcessDefinition(newId, name ?? $"{Name} - کپی");
        var ids = _nodes.ToDictionary(n => n.Id, _ => Guid.NewGuid());
        copy.ReplaceGraph(_nodes.Select(n => n with { Id = ids[n.Id] }),
            _transitions.Select(e => e with { Id = Guid.NewGuid(), SourceId = ids[e.SourceId], TargetId = ids[e.TargetId] }));
        return copy;
    }

    private void Touch() => UpdatedAt = DateTimeOffset.UtcNow;
}

public sealed record ProcessNode(Guid Id, string Kind, string Title, string Status, double X, double Y, string? Owner, int? SlaMinutes, string? Description)
{
    public static ProcessNode Create(Guid id, string kind, string title, double x, double y) =>
        new(id, kind, title, "draft", x, y, null, null, null);
}

public sealed record ProcessTransition(Guid Id, Guid SourceId, Guid TargetId, string? Label, string Route = "bezier", string? Condition = null, bool IsAnimated = false);
public sealed class DomainException(string message) : Exception(message);
