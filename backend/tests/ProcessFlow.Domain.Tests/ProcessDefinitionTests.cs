using ProcessFlow.Domain;
using Xunit;

namespace ProcessFlow.Domain.Tests;

public sealed class ProcessDefinitionTests
{
    [Fact]
    public void Rename_trims_name_and_updates_timestamp()
    {
        var process = new ProcessDefinition(Guid.NewGuid(), "  درخواست خرید  ");
        Assert.Equal("درخواست خرید", process.Name);
        Assert.NotEqual(default, process.UpdatedAt);
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public void Rename_rejects_empty_names(string name) =>
        Assert.Throws<DomainException>(() => new ProcessDefinition(Guid.NewGuid(), name));

    [Fact]
    public void ReplaceGraph_rejects_transition_to_unknown_node()
    {
        var process = new ProcessDefinition(Guid.NewGuid(), "فرآیند");
        var node = ProcessNode.Create(Guid.NewGuid(), "task", "بررسی", 0, 0);
        var transition = new ProcessTransition(Guid.NewGuid(), node.Id, Guid.NewGuid(), null);
        Assert.Throws<DomainException>(() => process.ReplaceGraph([node], [transition]));
    }

    [Fact]
    public void Process_user_normalizes_email_and_rejects_unknown_role()
    {
        var user = new ProcessUser(Guid.NewGuid(), "سارا محمدی", "SARA@EXAMPLE.IR", "manager");
        Assert.Equal("sara@example.ir", user.Email);
        Assert.Throws<DomainException>(() => new ProcessUser(Guid.NewGuid(), "کاربر", "member@example.ir", "owner"));
    }

    [Fact]
    public void Duplicate_generates_new_graph_ids_and_keeps_relationships()
    {
        var process = new ProcessDefinition(Guid.NewGuid(), "فرآیند");
        var start = ProcessNode.Create(Guid.NewGuid(), "start", "شروع", 10, 20);
        var end = ProcessNode.Create(Guid.NewGuid(), "end", "پایان", 100, 20);
        var edge = new ProcessTransition(Guid.NewGuid(), start.Id, end.Id, "انجام شد");
        process.ReplaceGraph([start, end], [edge]);

        var duplicate = process.Duplicate(Guid.NewGuid());

        Assert.Equal("فرآیند - کپی", duplicate.Name);
        Assert.Equal(2, duplicate.Nodes.Count);
        Assert.NotEqual(start.Id, duplicate.Nodes.First().Id);
        var copiedEdge = Assert.Single(duplicate.Transitions);
        Assert.Contains(duplicate.Nodes, n => n.Id == copiedEdge.SourceId);
        Assert.Contains(duplicate.Nodes, n => n.Id == copiedEdge.TargetId);
    }
}
