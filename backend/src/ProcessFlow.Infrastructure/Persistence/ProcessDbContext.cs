using Microsoft.EntityFrameworkCore;
using ProcessFlow.Application;
using ProcessFlow.Domain;

namespace ProcessFlow.Infrastructure;

public sealed class ProcessDbContext(DbContextOptions<ProcessDbContext> options) : DbContext(options)
{
    public DbSet<ProcessDefinition> Processes => Set<ProcessDefinition>();
    public DbSet<ProcessUser> Users => Set<ProcessUser>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var process = modelBuilder.Entity<ProcessDefinition>();
        process.ToTable("Processes");
        process.HasKey(x => x.Id);
        process.Property(x => x.Name).HasMaxLength(160).IsRequired();
        process.Property(x => x.CreatedAt).IsRequired();
        process.Property(x => x.UpdatedAt).IsRequired();
        process.HasIndex(x => x.AssignedUserId);
        process.HasMany<ProcessNode>("_nodes").WithOne().HasForeignKey("ProcessId").OnDelete(DeleteBehavior.Cascade);
        process.Navigation("_nodes").UsePropertyAccessMode(PropertyAccessMode.Field);
        process.HasMany<ProcessTransition>("_transitions").WithOne().HasForeignKey("ProcessId").OnDelete(DeleteBehavior.Cascade);
        process.Navigation("_transitions").UsePropertyAccessMode(PropertyAccessMode.Field);

        modelBuilder.Entity<ProcessNode>(entity =>
        {
            entity.ToTable("ProcessNodes"); entity.HasKey(x => x.Id);
            entity.Property(x => x.Title).HasMaxLength(200).IsRequired();
            entity.Property(x => x.Kind).HasMaxLength(40).IsRequired();
            entity.Property(x => x.Status).HasMaxLength(32).IsRequired();
        });
        modelBuilder.Entity<ProcessUser>(entity =>
        {
            entity.ToTable("ProcessUsers"); entity.HasKey(x => x.Id);
            entity.Property(x => x.FullName).HasMaxLength(120).IsRequired();
            entity.Property(x => x.Email).HasMaxLength(254).IsRequired();
            entity.HasIndex(x => x.Email).IsUnique();
            entity.Property(x => x.Role).HasMaxLength(24).IsRequired();
        });
        modelBuilder.Entity<ProcessTransition>(entity =>
        {
            entity.ToTable("ProcessTransitions"); entity.HasKey(x => x.Id);
            entity.Property(x => x.Route).HasMaxLength(24).IsRequired();
            entity.Property(x => x.Label).HasMaxLength(160);
            entity.Property(x => x.Condition).HasMaxLength(500);
        });
    }
}

public sealed class EfProcessRepository(ProcessDbContext db) : IProcessRepository
{
    private IQueryable<ProcessDefinition> FullGraph() => db.Processes.Include("_nodes").Include("_transitions");

    public Task<ProcessDefinition?> GetAsync(Guid id, CancellationToken ct) =>
        FullGraph().SingleOrDefaultAsync(x => x.Id == id, ct);

    public async Task<IReadOnlyList<ProcessDefinition>> ListAsync(CancellationToken ct) =>
        await FullGraph().OrderByDescending(x => x.UpdatedAt).ToListAsync(ct);

    public async Task AddAsync(ProcessDefinition process, CancellationToken ct) =>
        await db.Processes.AddAsync(process, ct);

    public void Remove(ProcessDefinition process) => db.Processes.Remove(process);
    public Task SaveChangesAsync(CancellationToken ct) => db.SaveChangesAsync(ct);
}

public sealed class EfProcessUserRepository(ProcessDbContext db) : IProcessUserRepository
{
    public Task<ProcessUser?> GetAsync(Guid id, CancellationToken ct) => db.Users.SingleOrDefaultAsync(x => x.Id == id, ct);
    public async Task<IReadOnlyList<ProcessUser>> ListAsync(CancellationToken ct) => await db.Users.OrderBy(x => x.FullName).ToListAsync(ct);
    public async Task AddAsync(ProcessUser user, CancellationToken ct) => await db.Users.AddAsync(user, ct);
    public Task<bool> EmailExistsAsync(string email, CancellationToken ct) => db.Users.AnyAsync(x => x.Email == email, ct);
    public Task SaveChangesAsync(CancellationToken ct) => db.SaveChangesAsync(ct);
}
