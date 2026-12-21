using Microsoft.EntityFrameworkCore; using ProcessFlow.Application; using ProcessFlow.Domain;
namespace ProcessFlow.Infrastructure;
public sealed class ProcessDbContext(DbContextOptions<ProcessDbContext> options) : DbContext(options)
{
 public DbSet<ProcessDefinition> Processes => Set<ProcessDefinition>();
 protected override void OnModelCreating(ModelBuilder b) { var p=b.Entity<ProcessDefinition>(); p.HasKey(x=>x.Id); p.Property(x=>x.Name).HasMaxLength(160).IsRequired(); p.HasMany<ProcessNode>("_nodes").WithOne().HasForeignKey("ProcessId").OnDelete(DeleteBehavior.Cascade); p.Navigation("_nodes").UsePropertyAccessMode(PropertyAccessMode.Field); p.HasMany<ProcessTransition>("_transitions").WithOne().HasForeignKey("ProcessId").OnDelete(DeleteBehavior.Cascade); p.Navigation("_transitions").UsePropertyAccessMode(PropertyAccessMode.Field); b.Entity<ProcessNode>().HasKey(x=>x.Id); b.Entity<ProcessTransition>().HasKey(x=>x.Id); }
}
public sealed class EfProcessRepository(ProcessDbContext db) : IProcessRepository
{
 public async Task<ProcessDefinition?> GetAsync(Guid id,CancellationToken ct)=>await db.Processes.Include("_nodes").Include("_transitions").FirstOrDefaultAsync(x=>x.Id==id,ct);
 public async Task AddAsync(ProcessDefinition process,CancellationToken ct)=>await db.Processes.AddAsync(process,ct);
 public Task SaveChangesAsync(CancellationToken ct)=>db.SaveChangesAsync(ct);
 public async Task<IReadOnlyList<ProcessDefinition>> ListAsync(CancellationToken ct)=>await db.Processes.Include("_nodes").Include("_transitions").OrderByDescending(x=>x.UpdatedAt).ToListAsync(ct);
}
