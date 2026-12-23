
using DepoApi.Data;
using DepoApi.Models;
using DepoApi.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;

namespace DepoApi.Controllers;

[ApiController]
[Route("api/partners")]
public class PartnersController : ControllerBase
{
    private readonly AppDbContext _context;

    public PartnersController(AppDbContext context)
    {
        _context = context;
    }

    // Összes partner lekérése
    [HttpGet]
    public async Task<IActionResult> GetPartners()
    {
        var partners = await _context.Partners
            .AsNoTracking()
            .Select(p => new
            {
                p.PartnerId,
                p.PartnerName,
                p.PartnerEmail,
                p.PartnerStatus,
                p.IsDealer,
                p.CreatedDate,
                p.ModifiedDate
            })
            .OrderBy(p => p.PartnerName)
            .ToListAsync();

        return Ok(partners);
    }

    // Egyetlen partner lekérése
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetPartner(int id)
    {
        var partner = await _context.Partners
            .AsNoTracking()
            .Where(p => p.PartnerId == id)
            .Select(p => new
            {
                p.PartnerId,
                p.PartnerName,
                p.PartnerEmail,
                p.PartnerStatus,
                p.IsDealer,
                p.CreatedDate,
                p.ModifiedDate
            })
            .FirstOrDefaultAsync();

        if (partner == null)
            return NotFound("A partner nem található.");

        return Ok(partner);
    }

    // Aktív partnerek lekérése
    [HttpGet("active")]
    public async Task<IActionResult> GetActivePartners()
    {
        var partners = await _context.Partners
            .AsNoTracking()
            .Where(p => p.PartnerStatus == 1)
            .Select(p => new
            {
                p.PartnerId,
                p.PartnerName,
                p.PartnerEmail,
                p.IsDealer
            })
            .OrderBy(p => p.PartnerName)
            .ToListAsync();

        return Ok(partners);
    }

    // Új partner létrehozása
    [Authorize(Roles = "1,2")]
    [HttpPost]
    public async Task<IActionResult> CreatePartner(
        PartnerDto dto)
    {
        var partner = new Partner
        {
            PartnerName = dto.PartnerName,
            PartnerEmail = dto.PartnerEmail,
            IsDealer = dto.IsDealer,
            PartnerStatus = 1,
            CreatedDate = DateTime.UtcNow
        };

        _context.Partners.Add(partner);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetPartner),
            new { id = partner.PartnerId },
            new
            {
                partner.PartnerId,
                partner.PartnerName,
                partner.PartnerEmail,
                partner.PartnerStatus,
                partner.IsDealer
            });
    }

    // Partner módosítása
    [Authorize(Roles = "1,2")]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdatePartner(
        int id, PartnerDto dto)
    {
        var partner = await _context.Partners.FindAsync(id);

        if (partner == null)
            return NotFound("A partner nem található.");

        partner.PartnerName = dto.PartnerName;
        partner.PartnerEmail = dto.PartnerEmail;
        partner.IsDealer = dto.IsDealer;
        partner.ModifiedDate = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    // Partner aktiválása vagy inaktiválása
    [Authorize(Roles = "1,2")]
    [HttpPatch("{id:int}/status")]
    public async Task<IActionResult> ChangeStatus(
        int id, [FromQuery] bool active)
    {
        var partner = await _context.Partners.FindAsync(id);

        if (partner == null)
            return NotFound("A partner nem található.");

        partner.PartnerStatus = active ? (sbyte)1 : (sbyte)0;
        partner.ModifiedDate = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return NoContent();
    }
}
