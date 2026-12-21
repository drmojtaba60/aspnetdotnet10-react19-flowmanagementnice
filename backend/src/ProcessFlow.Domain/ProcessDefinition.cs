namespace ProcessFlow.Domain;

public sealed class ProcessDefinition
{
    private readonly List<ProcessNode> _nodes = [];
    private readonly List<ProcessTransition> _transitions = [];
    private ProcessDefinition() { }
    public ProcessDefinition(Guid id, string name) { Id = id; Rename(name); }
    public Guid Id { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public DateTimeOffset UpdatedAt { get; private set; }
    public IReadOnlyCollection<ProcessNode> Nodes => _nodes.AsReadOnly();
    public IReadOnlyCollection<ProcessTransition> Transitions => _transitions.AsReadOnly();
    public void Rename(string name) { if (string.IsNullOrWhiteSpace(name) || name.Length > 160) throw new DomainException("Process name must be between 1 and 160 characters."); Name = name.Trim(); UpdatedAt = DateTimeOffset.UtcNow; }
    public void ReplaceGraph(IEnumerable<ProcessNode> nodes, IEnumerable<ProcessTransition> transitions)
    {
        var nodeList = nodes.ToList(); var edgeList = transitions.ToList();
        if (nodeList.Select(n => n.Id).Distinct().Count() != nodeList.Count) throw new DomainException("Node identifiers must be unique.");
        var ids = nodeList.Select(n => n.Id).ToHashSet();
        if (edgeList.Any(e => !ids.Contains(e.SourceId) || !ids.Contains(e.TargetId))) throw new DomainException("Transitions must reference nodes in this process.");
        _nodes.Clear(); _nodes.AddRange(nodeList); _transitions.Clear(); _transitions.AddRange(edgeList); UpdatedAt = DateTimeOffset.UtcNow;
    }
}
public sealed record ProcessNode(Guid Id, string Kind, string Title, string Status, double X, double Y, string? Owner, int? SlaMinutes, string? Description)
{
    public static ProcessNode Create(Guid id, string kind, string title, double x, double y) => new(id, kind, title, "draft", x, y, null, null, null);
}
public sealed record ProcessTransition(Guid Id, Guid SourceId, Guid TargetId, string? Label, string Route = "bezier", string? Condition = null, bool IsAnimated = false);
public sealed class DomainException(string message) : Exception(message);
