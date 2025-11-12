using BulletinBoard.Api.Models;
using BulletinBoard.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace BulletinBoard.Api.controllers;

[ApiController]
[Route("api/[controller]")]
public class AdsController : ControllerBase
{
    private readonly IAdRepository _repo;
    private readonly IWebHostEnvironment _env;
    public AdsController(IAdRepository repo, IWebHostEnvironment env)
    {
        _repo = repo;
        _env = env;
    }

    [HttpGet]
    public async Task<IActionResult> Get([FromQuery] string? search, [FromQuery] string? Category,
    [FromQuery] decimal? minPrice, [FromQuery] decimal? maxPrice)
    {
        var items = await _repo.GetAllAsync();

        if (!string.IsNullOrWhiteSpace(search))
        {
            search = search.ToLowerInvariant();
            items = items.Where(a => a.Title.ToLower().Contains(search) || a.Description.ToLower().Contains(search));

        }
        if (!string.IsNullOrWhiteSpace(Category))
        {
            items = items.Where(a => a.Category.Equals(Category, StringComparison.OrdinalIgnoreCase));
        }
        if (minPrice.HasValue) items = items.Where(a => (a.Price ?? 0) >= minPrice);
        if (maxPrice.HasValue) items = items.Where(a => (a.Price ?? 0) <= maxPrice);

        return Ok(items);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(string id)
    {
        var ad = await _repo.GetByIdAsync(id);
        return ad is null ? NotFound() : Ok(ad);
    }

   [HttpPost]
    [RequestSizeLimit(10_000_000)] 
    public async Task<IActionResult> Create([FromForm] Ad ad, IFormFile? image)
    {
        if (string.IsNullOrWhiteSpace(ad.OwnerId))
            return BadRequest("OwnerId is required");

       
        if (image != null && image.Length > 0)
        {
            var uploadDir = Path.Combine(_env.WebRootPath ?? "wwwroot", "uploads");
            if (!Directory.Exists(uploadDir))
                Directory.CreateDirectory(uploadDir);

            var fileName = Guid.NewGuid().ToString() + Path.GetExtension(image.FileName);
            var filePath = Path.Combine(uploadDir, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await image.CopyToAsync(stream);
            }

            var fileUrl = $"{Request.Scheme}://{Request.Host}/uploads/{fileName}";
            ad.Image = fileUrl;
        }

        var created = await _repo.CreateAsync(ad);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] Ad ad)
    {
        var updated = await _repo.UpdateAsync(id, ad);
        return updated is null ? NotFound() : Ok(updated);
    }
    
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        var ok = await _repo.DeleteAsync(id);
        return ok ? NoContent() : NotFound();
    }


}