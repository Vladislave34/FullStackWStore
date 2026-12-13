using Core.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Telegram.Bot;

namespace Core.Services;

public class TelegramNotificationService : ITelegramNotificationService
{
    private readonly TelegramBotClient? _bot;
    private readonly ILogger<TelegramNotificationService> _logger;

    public TelegramNotificationService(IConfiguration config, ILogger<TelegramNotificationService> logger)
    {
        _logger = logger;
        var token = config["Telegram:BotToken"];
        if (string.IsNullOrWhiteSpace(token))
        {
            _logger.LogWarning("Telegram:BotToken is not configured. Telegram notifications are disabled.");
            return;
        }

        _bot = new TelegramBotClient(token);
    }

    public async Task SendOrderStatusAsync(long chatId, string orderStatus, Guid orderId)
    {
        var message = orderStatus switch
        {
            "Confirmed"  => $"✅ Замовлення #{orderId.ToString()[..8]} підтверджено",
            "Processing" => $"⚙️ Замовлення #{orderId.ToString()[..8]} в обробці",
            "Shipped"    => $"🚚 Замовлення #{orderId.ToString()[..8]} відправлено",
            "Delivered"  => $"📦 Замовлення #{orderId.ToString()[..8]} доставлено",
            "Cancelled"  => $"❌ Замовлення #{orderId.ToString()[..8]} скасовано",
            _            => $"ℹ️ Статус замовлення #{orderId.ToString()[..8]}: {orderStatus}"
        };

        await SendMessageAsync(chatId, message);
    }

    public async Task SendMessageAsync(long chatId, string message)
    {
        if (_bot is null)
        {
            _logger.LogWarning("Skipping Telegram message to chat {ChatId}: Telegram bot is not configured.", chatId);
            return;
        }

        try
        {
            await _bot.SendMessage(chatId, message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send Telegram message to chat {ChatId}.", chatId);
        }
    }
}
