using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Cabra.Api.Constants;
using Cabra.Api.Data;
using Cabra.Api.DTOs;
using Cabra.Api.Entities;

namespace Cabra.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ContactController(ApplicationDbContext db) : ControllerBase
{
    [HttpPost]
    public async Task<ActionResult<ContactMessageDto>> Create([FromBody] ContactCreateDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Name) ||
            string.IsNullOrWhiteSpace(dto.Email) ||
            string.IsNullOrWhiteSpace(dto.Message))
        {
            return BadRequest(new { message = "Nombre, email y mensaje son obligatorios." });
        }

        var msg = new ContactMessage
        {
            Name = dto.Name.Trim(),
            Email = dto.Email.Trim(),
            Phone = string.IsNullOrWhiteSpace(dto.Phone) ? null : dto.Phone.Trim(),
            Message = dto.Message.Trim()
        };

        db.ContactMessages.Add(msg);
        await db.SaveChangesAsync();

        return Ok(ToDto(msg));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpGet]
    public async Task<ActionResult<List<ContactMessageDto>>> GetAll()
    {
        var list = await db.ContactMessages
            .OrderByDescending(m => m.CreatedAt)
            .ToListAsync();
        return Ok(list.Select(ToDto).ToList());
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPut("{id:int}/read")]
    public async Task<ActionResult<ContactMessageDto>> MarkRead(int id)
    {
        var msg = await db.ContactMessages.FindAsync(id);
        if (msg == null) return NotFound();
        msg.IsRead = true;
        await db.SaveChangesAsync();
        return Ok(ToDto(msg));
    }

    [Authorize(Roles = AppRoles.Admin)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var msg = await db.ContactMessages.FindAsync(id);
        if (msg == null) return NotFound();
        db.ContactMessages.Remove(msg);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private static ContactMessageDto ToDto(ContactMessage m) =>
        new(m.Id, m.Name, m.Email, m.Phone, m.Message, m.IsRead, m.CreatedAt);
}
