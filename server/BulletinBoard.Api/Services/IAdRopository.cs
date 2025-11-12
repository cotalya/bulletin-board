using BulletinBoard.Api.Models;

namespace BulletinBoard.Api.Services;

public interface IAdRepository
{
    Task<IEnumerable<Ad>> GetAllAsync();
    Task<Ad?> GetByIdAsync(string id);
    Task<Ad> CreateAsync(Ad ad);
    Task<Ad?> UpdateAsync(string id, Ad update);
    Task<bool> DeleteAsync(string Ad);
}