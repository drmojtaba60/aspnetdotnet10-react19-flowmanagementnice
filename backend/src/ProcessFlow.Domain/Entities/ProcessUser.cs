namespace ProcessFlow.Domain;

/// <summary>A workspace member who can own processes and receive assignments.</summary>
public sealed class ProcessUser
{
    private ProcessUser() { }

    public ProcessUser(Guid id, string fullName, string email, string role = "member")
    {
        Id = id == Guid.Empty ? Guid.NewGuid() : id;
        UpdateProfile(fullName, email, role);
        IsActive = true;
        CreatedAt = DateTimeOffset.UtcNow;
    }

    public Guid Id { get; private set; }
    public string FullName { get; private set; } = string.Empty;
    public string Email { get; private set; } = string.Empty;
    public string Role { get; private set; } = "member";
    public bool IsActive { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }

    public void UpdateProfile(string fullName, string email, string role)
    {
        if (string.IsNullOrWhiteSpace(fullName) || fullName.Trim().Length > 120)
            throw new DomainException("نام کاربر باید بین ۱ تا ۱۲۰ نویسه باشد.");
        if (string.IsNullOrWhiteSpace(email) || email.Trim().Length > 254 || !email.Contains('@'))
            throw new DomainException("نشانی ایمیل معتبر نیست.");
        if (role is not ("admin" or "manager" or "member"))
            throw new DomainException("نقش کاربر معتبر نیست.");
        FullName = fullName.Trim();
        Email = email.Trim().ToLowerInvariant();
        Role = role;
    }

    public void Deactivate() => IsActive = false;
}
