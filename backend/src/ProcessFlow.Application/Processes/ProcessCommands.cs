using ProcessFlow.Domain;

namespace ProcessFlow.Application;

public interface IProcessRepository
{
    Task<ProcessDefinition?> GetAsync(Guid id, CancellationToken ct);
    Task<IReadOnlyList<ProcessDefinition>> ListAsync(CancellationToken ct);
    Task AddAsync(ProcessDefinition process, CancellationToken ct);
    void Remove(ProcessDefinition process);
    Task SaveChangesAsync(CancellationToken ct);
}

// Requests are kept separate from handlers so HTTP, background jobs and tests share the same use cases.
public sealed record CreateProcessCommand(string Name);
public sealed record RenameProcessCommand(Guid Id, string Name);
public sealed record DuplicateProcessCommand(Guid Id, string? Name = null);
public sealed record DeleteProcessCommand(Guid Id);
public sealed record AssignProcessCommand(Guid Id, Guid? UserId);
public sealed record SaveProcessGraphCommand(Guid Id, IReadOnlyList<ProcessNode> Nodes, IReadOnlyList<ProcessTransition> Transitions);
public sealed record ProcessDto(Guid Id, string Name, DateTimeOffset CreatedAt, DateTimeOffset UpdatedAt,
    Guid? AssignedUserId, IReadOnlyCollection<ProcessNode> Nodes, IReadOnlyCollection<ProcessTransition> Transitions);

public sealed class ProcessCommands(IProcessRepository repository, IProcessUserRepository users)
{
    public async Task<ProcessDto> Create(CreateProcessCommand command, CancellationToken ct)
    {
        var process = new ProcessDefinition(Guid.NewGuid(), command.Name);
        await repository.AddAsync(process, ct);
        await repository.SaveChangesAsync(ct);
        return Map(process);
    }

    public async Task<ProcessDto?> Rename(RenameProcessCommand command, CancellationToken ct)
    {
        var process = await repository.GetAsync(command.Id, ct);
        if (process is null) return null;
        process.Rename(command.Name);
        await repository.SaveChangesAsync(ct);
        return Map(process);
    }

    public async Task<ProcessDto?> SaveGraph(SaveProcessGraphCommand command, CancellationToken ct)
    {
        var process = await repository.GetAsync(command.Id, ct);
        if (process is null) return null;
        process.ReplaceGraph(command.Nodes, command.Transitions);
        await repository.SaveChangesAsync(ct);
        return Map(process);
    }

    public async Task<ProcessDto?> Assign(AssignProcessCommand command, CancellationToken ct)
    {
        var process = await repository.GetAsync(command.Id, ct);
        if (process is null) return null;
        if (command.UserId is { } userId)
        {
            var user = await users.GetAsync(userId, ct);
            if (user is null || !user.IsActive) throw new DomainException("کاربر انتخاب‌شده وجود ندارد یا غیرفعال است.");
        }
        process.AssignTo(command.UserId);
        await repository.SaveChangesAsync(ct);
        return Map(process);
    }

    public async Task<ProcessDto?> Duplicate(DuplicateProcessCommand command, CancellationToken ct)
    {
        var source = await repository.GetAsync(command.Id, ct);
        if (source is null) return null;
        var duplicate = source.Duplicate(Guid.NewGuid(), command.Name);
        await repository.AddAsync(duplicate, ct);
        await repository.SaveChangesAsync(ct);
        return Map(duplicate);
    }

    public async Task<bool> Delete(DeleteProcessCommand command, CancellationToken ct)
    {
        var process = await repository.GetAsync(command.Id, ct);
        if (process is null) return false;
        repository.Remove(process);
        await repository.SaveChangesAsync(ct);
        return true;
    }

    public async Task<IReadOnlyList<ProcessDto>> List(CancellationToken ct) =>
        (await repository.ListAsync(ct)).Select(Map).ToList();

    public async Task<ProcessDto?> Get(Guid id, CancellationToken ct)
    {
        var process = await repository.GetAsync(id, ct);
        return process is null ? null : Map(process);
    }

    private static ProcessDto Map(ProcessDefinition p) =>
        new(p.Id, p.Name, p.CreatedAt, p.UpdatedAt, p.AssignedUserId, p.Nodes, p.Transitions);
}
