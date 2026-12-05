namespace Core.Models.Feedback;

public class FeedbackItemModel
{
    public Guid Id { get; set; }
    public string Text { get; set; } = string.Empty;
    public int Rating { get; set; }
    public string UserName { get; set; } = string.Empty;
    public string? UserImage { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<string> Images { get; set; } = new List<string>();
}