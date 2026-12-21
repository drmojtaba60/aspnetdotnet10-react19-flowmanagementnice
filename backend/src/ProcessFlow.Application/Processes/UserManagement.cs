using ProcessFlow.Domain;

namespace ProcessFlow.Application;

public interface IProcessUserRepository
{
    Task<ProcessUser?> GetAsync(Guid id, CancellationToken ct);
    Task<IReadOnlyList<ProcessUser>> ListAsync(CancellationToken ct);
    Task AddAsync(ProcessUser user, CancellationToken ct);
    Task<bool> EmailExistsAsync(string email, CancellationToken ct);
    Task SaveChangesAsync(CancellationToken ct);
}

public sealed record CreateUserCommand(string FullName, string Email, string Role);
public sealed record ProcessUserDto(Guid Id, string FullName, string Email, string Role, bool IsActive, DateTimeOffset CreatedAt);

/// <summary>Workspace member management use cases.</summary>
public sealed class UserManagement(IProcessUserRepository users)
{
    public async Task<IReadOnlyList<ProcessUserDto>> List(CancellationToken ct) =>
        (await users.ListAsync(ct)).Select(Map).ToList();

    public async Task<ProcessUserDto> Create(CreateUserCommand command, CancellationToken ct)
    {
        var user = new ProcessUser(Guid.NewGuid(), command.FullName, command.Email, command.Role);
        if (await users.EmailExistsAsync(user.Email, ct)) throw new DomainException("این ایمیل پیش‌تر ثبت شده است.");
        await users.AddAsync(user, ct);
        await users.SaveChangesAsync(ct);
        return Map(user);
    }

    private static ProcessUserDto Map(ProcessUser user) =>
        new(user.Id, user.FullName, user.Email, user.Role, user.IsActive, user.CreatedAt);
}
