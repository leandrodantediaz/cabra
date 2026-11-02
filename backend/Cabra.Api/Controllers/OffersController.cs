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
public class OffersController(
    ApplicationDbContext db,
    ImageStorageService imageStorage) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<OfferDto>>> GetAll([FromQuery] bool includeInactive = false)
    {
        var query = db.Offers.AsQueryable();
        if (!includeInactive)
            query = query.Where(o => o.IsActive);

        var offers = await query.OrderByDescending(o => o.CreatedAt).ToListAsync();
        return Ok(offers.Select(ToDto).ToList());
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPost]
    public async Task<ActionResult<OfferDto>> Create([FromBody] OfferCreateUpdateDto dto)
    {
        var offer = new Offer
        {
            Title = dto.Title.Trim(),
            Description = dto.Description.Trim(),
            IsActive = dto.IsActive
        };
        db.Offers.Add(offer);
        await db.SaveChangesAsync();
        return Ok(ToDto(offer));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<OfferDto>> Update(int id, [FromBody] OfferCreateUpdateDto dto)
    {
        var offer = await db.Offers.FindAsync(id);
        if (offer == null) return NotFound();

        offer.Title = dto.Title.Trim();
        offer.Description = dto.Description.Trim();
        offer.IsActive = dto.IsActive;
        await db.SaveChangesAsync();
        return Ok(ToDto(offer));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var offer = await db.Offers.FindAsync(id);
        if (offer == null) return NotFound();

        imageStorage.DeleteIfExists(offer.ImageUrl);
        db.Offers.Remove(offer);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPost("{id:int}/image")]
    [RequestSizeLimit(5 * 1024 * 1024)]
    public async Task<ActionResult<OfferDto>> UploadImage(int id, IFormFile file)
    {
        var offer = await db.Offers.FindAsync(id);
        if (offer == null) return NotFound();

        imageStorage.DeleteIfExists(offer.ImageUrl);
        offer.ImageUrl = await imageStorage.SaveOfferImageAsync(file);
        await db.SaveChangesAsync();
        return Ok(ToDto(offer));
    }

    private static OfferDto ToDto(Offer o) =>
        new(o.Id, o.Title, o.Description, o.ImageUrl, o.IsActive, o.CreatedAt);
}
