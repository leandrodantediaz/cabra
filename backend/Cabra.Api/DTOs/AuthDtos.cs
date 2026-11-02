using System.ComponentModel.DataAnnotations;

namespace Cabra.Api.DTOs;

public record RegisterRequest(
    [Required][EmailAddress] string Email,
    [Required][MinLength(5)] string Password,
    [Required] string FullName);

public record LoginRequest(
    [Required][EmailAddress] string Email,
    [Required] string Password);

public record UserDto(string Id, string Email, string FullName, string Role);

public record AuthResponse(string Token, DateTime ExpiresAt, UserDto User);
