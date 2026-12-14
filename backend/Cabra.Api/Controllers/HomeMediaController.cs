using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Cabra.Api.Constants;
using Cabra.Api.Data;
using Cabra.Api.DTOs;
using Cabra.Api.Entities;
using Cabra.Api.Services;

namespace Cabra.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HomeMediaController(ApplicationDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<HomeMediaDto>>> GetAll([FromQuery] bool includeInactive = false)
    {
        var query = db.HomeMedias.AsQueryable();
        if (!includeInactive)
            query = query.Where(m => m.IsActive);

        var items = await query
            .OrderBy(m => m.SortOrder)
            .ThenByDescending(m => m.CreatedAt)
            .ToListAsync();

        return Ok(items.Select(Map).ToList());
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPost]
    public async Task<ActionResult<HomeMediaDto>> Create([FromBody] HomeMediaCreateUpdateDto dto)
    {
        var platform = MediaEmbedHelper.NormalizePlatform(dto.Platform);
        var embed = MediaEmbedHelper.ToEmbedUrl(platform, dto.UrlOrEmbed);
        if (embed == null)
            return BadRequest(new { message = "No se pudo interpretar la URL. Pegá el link de TikTok, YouTube o Instagram." });

        var item = new HomeMedia
        {
            Platform = platform,
            Title = string.IsNullOrWhiteSpace(dto.Title) ? platform : dto.Title.Trim(),
            EmbedUrl = embed,
            SortOrder = dto.SortOrder,
            IsActive = dto.IsActive
        };
        db.HomeMedias.Add(item);
        await db.SaveChangesAsync();
        return Ok(Map(item));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<HomeMediaDto>> Update(int id, [FromBody] HomeMediaCreateUpdateDto dto)
    {
        var item = await db.HomeMedias.FirstOrDefaultAsync(m => m.Id == id);
        if (item == null) return NotFound();

        var platform = MediaEmbedHelper.NormalizePlatform(dto.Platform);
        var embed = MediaEmbedHelper.ToEmbedUrl(platform, dto.UrlOrEmbed);
        if (embed == null)
            return BadRequest(new { message = "No se pudo interpretar la URL. Pegá el link de TikTok, YouTube o Instagram." });

        item.Platform = platform;
        item.Title = string.IsNullOrWhiteSpace(dto.Title) ? platform : dto.Title.Trim();
        item.EmbedUrl = embed;
        item.SortOrder = dto.SortOrder;
        item.IsActive = dto.IsActive;
        await db.SaveChangesAsync();
        return Ok(Map(item));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var item = await db.HomeMedias.FindAsync(id);
        if (item == null) return NotFound();
        db.HomeMedias.Remove(item);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private static HomeMediaDto Map(HomeMedia m) =>
        new(m.Id, m.Platform, m.Title, m.EmbedUrl, m.SortOrder, m.IsActive, m.CreatedAt);
}
