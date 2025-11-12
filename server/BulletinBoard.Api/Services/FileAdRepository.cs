using System.Text.Json;
using BulletinBoard.Api.Models;

namespace BulletinBoard.Api.Services;

public class FileAdRepository : IAdRepository
{
    private readonly string _filePath;
    private readonly JsonSerializerOptions _jsonOptions = new(JsonSerializerDefaults.Web)
    {
        WriteIndented = true
    };

    private readonly SemaphoreSlim _lock = new(1, 1);

    public FileAdRepository(IWebHostEnvironment env)
    {
        var dataDir = Path.Combine(env.ContentRootPath, "Data");
        Directory.CreateDirectory(dataDir);

        _filePath = Path.Combine(dataDir, "ads.json");

        if (!File.Exists(_filePath))
            File.WriteAllText(_filePath, "[]");
    }

    public async Task<IEnumerable<Ad>> GetAllAsync()
    {
        await _lock.WaitAsync();
        try
        {
            using var stream = File.OpenRead(_filePath);
            var items = await JsonSerializer.DeserializeAsync<List<Ad>>(stream, _jsonOptions) ?? new();
            return items.OrderByDescending(a => a.CreatedAt);
        }
        finally
        {
            _lock.Release();
        }
    }

    public async Task<Ad?> GetByIdAsync(string id)
    {
        var list = (await GetAllAsync()).ToList();
        return list.FirstOrDefault(a => a.Id == id);
    }

    public async Task<Ad> CreateAsync(Ad ad)
    {
        await _lock.WaitAsync();
        try
        {
            var list = (await ReadListAsync()).ToList();

            ad.Id = Guid.NewGuid().ToString();
            ad.CreatedAt = DateTime.UtcNow;

            list.Add(ad);
            await WriteListAsync(list);

            return ad;
        }
        finally
        {
            _lock.Release();
        }
    }

    public async Task<Ad?> UpdateAsync(string id, Ad updated)
    {
        await _lock.WaitAsync();
        try
        {
            var list = (await ReadListAsync()).ToList();
            var idx = list.FindIndex(a => a.Id == id);

            if (idx == -1)
                return null;

            updated.Id = id;
            updated.CreatedAt = list[idx].CreatedAt;

            list[idx] = updated;

            await WriteListAsync(list);

            return updated;
        }
        finally
        {
            _lock.Release();
        }
    }

    public async Task<bool> DeleteAsync(string id)
    {
        await _lock.WaitAsync();
        try
        {
            var list = (await ReadListAsync()).ToList();
            var removed = list.RemoveAll(a => a.Id == id) > 0;

            if (removed)
                await WriteListAsync(list);

            return removed;
        }
        finally
        {
            _lock.Release();
        }
    }

    private async Task<IEnumerable<Ad>> ReadListAsync()
    {
        using var stream = File.OpenRead(_filePath);
        return await JsonSerializer.DeserializeAsync<List<Ad>>(stream, _jsonOptions) ?? new();
    }

    private async Task WriteListAsync(IEnumerable<Ad> list)
    {
        await using var stream = File.Create(_filePath);
        await JsonSerializer.SerializeAsync(stream, list, _jsonOptions);
    }
}