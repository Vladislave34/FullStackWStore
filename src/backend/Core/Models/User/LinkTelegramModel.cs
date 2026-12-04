namespace Core.Models.User;

public sealed record LinkTelegramModel
{
    public long ChatId { get; init; }
}