using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using Cabra.Api.DTOs;
using Cabra.Api.Entities;

namespace Cabra.Api.Services;

public class JwtTokenService(IConfiguration configuration)
{
    public AuthResponse CreateAuthResponse(ApplicationUser user, IList<string> roles)
    {
        var role = roles.FirstOrDefault() ?? Constants.AppRoles.Cliente;
        var expires = DateTime.UtcNow.AddDays(int.Parse(configuration["Jwt:ExpireDays"] ?? "7"));
        var token = GenerateToken(user, role, expires);

        return new AuthResponse(
            token,
            expires,
            new UserDto(user.Id, user.Email ?? "", user.FullName, role));
    }

    private string GenerateToken(ApplicationUser user, string role, DateTime expires)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(configuration["Jwt:Key"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id),
            new(JwtRegisteredClaimNames.Email, user.Email ?? ""),
            new(ClaimTypes.Name, user.FullName),
            new(ClaimTypes.Role, role)
        };

        var token = new JwtSecurityToken(
            issuer: configuration["Jwt:Issuer"],
            audience: configuration["Jwt:Audience"],
            claims: claims,
            expires: expires,
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
