
using DepoApi.Data;
using DepoApi.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using DbUser = DepoApi.Models.User;

namespace DepoApi.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;

    public AuthController(
        AppDbContext context,
        IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u =>
                u.UserName == dto.UserName &&
                u.UserStatus == 1);

        if (user == null)
            return Unauthorized("Hibás belépési adatok.");

        var hasher = new PasswordHasher<DbUser>();
        PasswordVerificationResult result;

        try
        {
            result = hasher.VerifyHashedPassword(
                user, user.Password, dto.Password);
        }
        catch (FormatException)
        {
            return Unauthorized("Hibás belépési adatok.");
        }

        if (result == PasswordVerificationResult.Failed)
            return Unauthorized("Hibás belépési adatok.");

        if (result ==
            PasswordVerificationResult.SuccessRehashNeeded)
        {
            user.Password = hasher.HashPassword(
                user, dto.Password);

            await _context.SaveChangesAsync();
        }

        var role = user.UserRole.ToString();

        var claims = new[]
        {
            new Claim("sub", user.UserId.ToString()),
            new Claim("name", user.UserName),
            new Claim("role", role)
        };

        var key = new SymmetricSecurityKey(
            Convert.FromBase64String(
                _configuration["Jwt:Key"]!));

        var credentials = new SigningCredentials(
            key, SecurityAlgorithms.HmacSha256);

        var expires = DateTime.UtcNow.AddHours(1);

        var token = new JwtSecurityToken(
            issuer: "DepoApi",
            audience: "DepoClient",
            claims: claims,
            expires: expires,
            signingCredentials: credentials);

        return Ok(new
        {
            token = new JwtSecurityTokenHandler()
                .WriteToken(token),
            user.UserId,
            user.UserName,
            user.UserRole,
            expires
        });
    }
}
