using DepoApi.Data;
using DepoApi.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using DbUser = DepoApi.Models.User;

namespace DepoApi.Controllers;

[ApiController]
[Route("api/users")]
[Authorize(Roles = "1")]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _context;

    public UsersController(AppDbContext context)
    {
        _context = context;
    }

    private bool TryGetAdminId(out short adminId)
    {
        var id = User.FindFirst("sub")?.Value
            ?? User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        return short.TryParse(id, out adminId)
            && adminId > 0;
    }

    // Felhasznalok listazasa
    [HttpGet]
    public async Task<IActionResult> GetUsers()
    {
        var users = await _context.Users
            .AsNoTracking()
            .OrderBy(u => u.UserName)
            .Select(u => new
            {
                u.UserId,
                u.UserName,
                u.FirstName,
                u.LastName,
                u.UserEmail,
                u.UserRole,
                u.UserStatus,
                u.CreatedDate,
                u.ModifiedDate,
                u.UpdatedBy
            })
            .ToListAsync();

        return Ok(users);
    }

    // Egy felhasznalo lekerdezese
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetUser(int id)
    {
        var user = await _context.Users
            .AsNoTracking()
            .Where(u => u.UserId == id)
            .Select(u => new
            {
                u.UserId,
                u.UserName,
                u.FirstName,
                u.LastName,
                u.UserEmail,
                u.UserRole,
                u.UserStatus,
                u.CreatedDate,
                u.ModifiedDate,
                u.UpdatedBy
            })
            .FirstOrDefaultAsync();

        if (user == null)
            return NotFound("A felhasználó nem található.");

        return Ok(user);
    }

    // Uj felhasznalo letrehozasa
    [HttpPost]
    public async Task<IActionResult> CreateUser(UserCreateDto dto)
    {
        if (!TryGetAdminId(out var adminId))
            return Forbid();

        var userName = dto.UserName.Trim();

        if (await _context.Users.AnyAsync(
            u => u.UserName == userName))
        {
            return Conflict("A felhasználónév már létezik.");
        }

        var role = await _context
            .Set<DepoApi.Models.Userrole>()
            .FindAsync(dto.UserRole);

        if (role == null)
            return BadRequest("Érvénytelen jogosultság.");

        var user = new DbUser
        {
            UserName = userName,
            FirstName = dto.FirstName.Trim(),
            LastName = dto.LastName.Trim(),
            UserEmail = dto.UserEmail.Trim(),
            UserRole = dto.UserRole,
            UserStatus = 1,
            CreatedDate = DateTime.UtcNow,
            UpdatedBy = adminId,
            Salt = ""
        };

        var hasher = new PasswordHasher<DbUser>();

        user.Password = hasher.HashPassword(
            user, dto.Password);

        _context.Users.Add(user);

        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetUser),
            new { id = user.UserId },
            new
            {
                user.UserId,
                user.UserName,
                user.FirstName,
                user.LastName,
                user.UserEmail,
                user.UserRole,
                user.UserStatus
            });
    }

    // Felhasznalo modositasa
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateUser(
        int id, UserDto dto)
    {
        if (!TryGetAdminId(out var adminId))
            return Forbid();

        var user = await _context.Users.FindAsync(id);

        if (user == null)
            return NotFound("A felhasználó nem található.");

        if (id == adminId && dto.UserRole != 1)
        {
            return BadRequest(
                "Saját adminisztrátori jogosultság nem vonható vissza.");
        }

        var userName = dto.UserName.Trim();

        if (await _context.Users.AnyAsync(u =>
            u.UserName == userName && u.UserId != id))
        {
            return Conflict("A felhasználónév már létezik.");
        }

        var role = await _context
            .Set<DepoApi.Models.Userrole>()
            .FindAsync(dto.UserRole);

        if (role == null)
            return BadRequest("Érvénytelen jogosultság.");

        user.UserName = userName;
        user.FirstName = dto.FirstName.Trim();
        user.LastName = dto.LastName.Trim();
        user.UserEmail = dto.UserEmail.Trim();
        user.UserRole = dto.UserRole;
        user.ModifiedDate = DateTime.UtcNow;
        user.UpdatedBy = adminId;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    // Felhasznalo jelszavanak csereje
    [HttpPut("{id:int}/password")]
    public async Task<IActionResult> ChangePassword(
        int id, PasswordChangeDto dto)
    {
        if (!TryGetAdminId(out var adminId))
            return Forbid();

        var user = await _context.Users.FindAsync(id);

        if (user == null)
            return NotFound("A felhasználó nem található.");

        var hasher = new PasswordHasher<DbUser>();

        user.Password = hasher.HashPassword(
            user, dto.Password);

        user.Salt = "";
        user.ModifiedDate = DateTime.UtcNow;
        user.UpdatedBy = adminId;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    // Felhasznalo aktivalasa vagy inaktivalasa
    [HttpPatch("{id:int}/status")]
    public async Task<IActionResult> ChangeStatus(
        int id, [FromQuery] bool? active)
    {
        if (!TryGetAdminId(out var adminId))
            return Forbid();

        if (active == null)
            return BadRequest("Az active paraméter kötelező.");

        var user = await _context.Users.FindAsync(id);

        if (user == null)
            return NotFound("A felhasználó nem található.");

        if (id == adminId && active == false)
        {
            return BadRequest(
                "Saját felhasználó nem inaktiválható.");
        }

        user.UserStatus = active == true
            ? (sbyte)1 : (sbyte)0;

        user.ModifiedDate = DateTime.UtcNow;
        user.UpdatedBy = adminId;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    // Jogosultsagok listazasa
    [HttpGet("roles")]
    public IActionResult GetRoles()
    {
        return Ok(new[]
        {
            new { id = 1, name = "Adminisztrátor" },
            new { id = 2, name = "Raktáros" },
            new { id = 3, name = "Leltárellenőr" },
            new { id = 4, name = "Csak olvasó" }
        });
    }
}
