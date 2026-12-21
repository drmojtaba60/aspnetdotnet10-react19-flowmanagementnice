using ProcessFlow.Domain;
namespace ProcessFlow.Application;

public interface IProcessRepository { Task<ProcessDefinition?> GetAsync(Guid id, CancellationToken ct); Task AddAsync(ProcessDefinition process, CancellationToken ct); Task SaveChangesAsync(CancellationToken ct); Task<IReadOnlyList<ProcessDefinition>> ListAsync(CancellationToken ct); }
public sealed record CreateProcessCommand(string Name);
public sealed record RenameProcessCommand(Guid Id, string Name);
public sealed record SaveProcessGraphCommand(Guid Id, IReadOnlyList<ProcessNode> Nodes, IReadOnlyList<ProcessTransition> Transitions);
public sealed record ProcessDto(Guid Id, string Name, DateTimeOffset UpdatedAt, IReadOnlyCollection<ProcessNode> Nodes, IReadOnlyCollection<ProcessTransition> Transitions);
public sealed class ProcessCommands(IProcessRepository repository)
{
    public async Task<ProcessDto> Create(CreateProcessCommand command, CancellationToken ct) { var process = new ProcessDefinition(Guid.NewGuid(), command.Name); await repository.AddAsync(process, ct); await repository.SaveChangesAsync(ct); return Map(process); }
    public async Task<ProcessDto?> Rename(RenameProcessCommand command, CancellationToken ct) { var process = await repository.GetAsync(command.Id, ct); if (process is null) return null; process.Rename(command.Name); await repository.SaveChangesAsync(ct); return Map(process); }
    public async Task<ProcessDto?> SaveGraph(SaveProcessGraphCommand command, CancellationToken ct) { var process = await repository.GetAsync(command.Id, ct); if (process is null) return null; process.ReplaceGraph(command.Nodes, command.Transitions); await repository.SaveChangesAsync(ct); return Map(process); }
    public async Task<IReadOnlyList<ProcessDto>> List(CancellationToken ct) => (await repository.ListAsync(ct)).Select(Map).ToList();
    public async Task<ProcessDto?> Get(Guid id, CancellationToken ct) { var process = await repository.GetAsync(id, ct); return process is null ? null : Map(process); }
    private static ProcessDto Map(ProcessDefinition p) => new(p.Id,p.Name,p.UpdatedAt,p.Nodes,p.Transitions);
}
