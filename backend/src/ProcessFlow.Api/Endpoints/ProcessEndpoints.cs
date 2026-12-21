using ProcessFlow.Application;
using ProcessFlow.Domain;

namespace ProcessFlow.Api.Endpoints;

public static class ProcessEndpoints
{
    public static IEndpointRouteBuilder MapProcessEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var users = endpoints.MapGroup("/api/users").WithTags("Users");
        users.MapGet("/", async (UserManagement management, CancellationToken ct) => Results.Ok(await management.List(ct)));
        users.MapPost("/", async (CreateUserCommand command, UserManagement management, CancellationToken ct) =>
        {
            try { return Results.Created("/api/users", await management.Create(command, ct)); }
            catch (DomainException e) { return Results.ValidationProblem(new Dictionary<string, string[]> { ["user"] = [e.Message] }); }
        });

        var api = endpoints.MapGroup("/api/processes").WithTags("Processes");
        api.MapGet("/", async (ProcessCommands commands, CancellationToken ct) =>
            Results.Ok(await commands.List(ct)));
        api.MapGet("/{id:guid}", async (Guid id, ProcessCommands commands, CancellationToken ct) =>
        {
            var process = await commands.Get(id, ct);
            return process is null ? Results.NotFound() : Results.Ok(process);
        });
        api.MapPost("/", async (CreateProcessCommand command, ProcessCommands commands, CancellationToken ct) =>
        {
            try { return Results.Created("/api/processes", await commands.Create(command, ct)); }
            catch (DomainException e) { return Results.ValidationProblem(new Dictionary<string, string[]> { ["name"] = [e.Message] }); }
        });
        api.MapPost("/{id:guid}/duplicate", async (Guid id, DuplicateBody body, ProcessCommands commands, CancellationToken ct) =>
        {
            try
            {
                var process = await commands.Duplicate(new(id, body.Name), ct);
                return process is null ? Results.NotFound() : Results.Created($"/api/processes/{process.Id}", process);
            }
            catch (DomainException e) { return Results.ValidationProblem(new Dictionary<string, string[]> { ["name"] = [e.Message] }); }
        });
        api.MapDelete("/{id:guid}", async (Guid id, ProcessCommands commands, CancellationToken ct) =>
            await commands.Delete(new(id), ct) ? Results.NoContent() : Results.NotFound());
        api.MapPut("/{id:guid}/assignee", async (Guid id, AssignBody body, ProcessCommands commands, CancellationToken ct) =>
        {
            try
            {
                var process = await commands.Assign(new(id, body.UserId), ct);
                return process is null ? Results.NotFound() : Results.Ok(process);
            }
            catch (DomainException e) { return Results.ValidationProblem(new Dictionary<string, string[]> { ["assignee"] = [e.Message] }); }
        });
        api.MapPut("/{id:guid}/name", async (Guid id, RenameBody body, ProcessCommands commands, CancellationToken ct) =>
        {
            try
            {
                var process = await commands.Rename(new(id, body.Name), ct);
                return process is null ? Results.NotFound() : Results.Ok(process);
            }
            catch (DomainException e) { return Results.ValidationProblem(new Dictionary<string, string[]> { ["name"] = [e.Message] }); }
        });
        api.MapPut("/{id:guid}/graph", async (Guid id, SaveGraphBody body, ProcessCommands commands, CancellationToken ct) =>
        {
            try
            {
                var process = await commands.SaveGraph(new(id, body.Nodes, body.Transitions), ct);
                return process is null ? Results.NotFound() : Results.Ok(process);
            }
            catch (DomainException e) { return Results.ValidationProblem(new Dictionary<string, string[]> { ["graph"] = [e.Message] }); }
        });
        return endpoints;
    }
}

public sealed record RenameBody(string Name);
public sealed record DuplicateBody(string? Name);
public sealed record AssignBody(Guid? UserId);
public sealed record SaveGraphBody(IReadOnlyList<ProcessNode> Nodes, IReadOnlyList<ProcessTransition> Transitions);
