using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Cabra.Api.Constants;
using Cabra.Api.DTOs;
using Cabra.Api.Services;

namespace Cabra.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SettingsController(SiteSettingsService settings) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<SiteSettingsDto>> Get() => Ok(await settings.GetAsync());

    [Authorize(Roles = AppRoles.Admin)]
    [HttpPut]
    public async Task<ActionResult<SiteSettingsDto>> Update([FromBody] SiteSettingsUpdateDto dto) =>
        Ok(await settings.UpdateAsync(dto));
}
