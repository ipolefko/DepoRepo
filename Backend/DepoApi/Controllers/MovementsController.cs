
using DepoApi.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using DepoApi.DTOs;
using DepoApi.Models;
using System.Data;
using Microsoft.AspNetCore.Authorization;

namespace DepoApi.Controllers;

[ApiController]
[Route("api/movements")]
public class MovementsController : ControllerBase
{
    private readonly AppDbContext _context;
    private int CurrentUserId =>
    int.Parse(User.FindFirst("sub")!.Value);

    public MovementsController(AppDbContext context)
    {
        _context = context;
    }

    // Készletmozgások szűrhető listája
    [HttpGet]
    public async Task<IActionResult> GetMovements(
        int? itemNumber = null,
        int? type = null,
        int? userId = null,
        DateTime? from = null,
        DateTime? to = null)
    {
        var query = _context.Movements.AsNoTracking();

        if (itemNumber.HasValue)
            query = query.Where(m =>
                m.ItemNumber == itemNumber.Value);

        if (type.HasValue)
            query = query.Where(m =>
                m.MvmCode == type.Value);

        if (userId.HasValue)
            query = query.Where(m =>
                m.CreatedBy == userId.Value);

        if (from.HasValue)
            query = query.Where(m =>
                m.CreatedAt >= from.Value.Date);

        if (to.HasValue)
        {
            if (to.Value.Date == DateTime.MaxValue.Date)
                return BadRequest("Érvénytelen záródátum.");

            var endDate = to.Value.Date.AddDays(1);

            query = query.Where(m =>
                m.CreatedAt < endDate);
        }

        var movements = await query
            .OrderByDescending(m => m.CreatedAt)
            .Select(m => new
            {
                m.TrId,
                m.ItemNumber,
                m.Quantity,
                m.MvmCode,
                m.CreatedAt,
                m.Description,
                m.PartnerId,
                m.CreatedBy
            })
            .ToListAsync();

        return Ok(movements);
    }

    // Bevételezés
    [Authorize(Roles = "1,2")]
    [HttpPost("receive")]
    public async Task<IActionResult> Receive(MovementDto dto)
    {
        return await CreateMovement(dto, 1);
    }

    // Kiadás
    [Authorize(Roles = "1,2")]
    [HttpPost("issue")]
    public async Task<IActionResult> Issue(MovementDto dto)
    {
        return await CreateMovement(dto, 2);
    }

    // Közös készletmozgási logika
    private async Task<IActionResult> CreateMovement(
        MovementDto dto, sbyte movementType)
    {
        await using var transaction =
            await _context.Database.BeginTransactionAsync(
                IsolationLevel.Serializable);

        // Termék ellenőrzése
        var product = await _context.Products
            .FindAsync(dto.ItemNumber);

        if (product == null)
            return NotFound("A termék nem található.");

        if (product.ProductStatus != 1)
            return BadRequest("A termék inaktív.");

        // Partner ellenőrzése
        var partner = await _context.Partners
            .FindAsync(dto.PartnerId);

        if (partner == null)
            return NotFound("A partner nem található.");

        if (partner.PartnerStatus != 1)
            return BadRequest("A partner inaktív.");

        if (movementType == 1 && partner.IsDealer != 1)
            return BadRequest("Beszállítót kell választani.");

        if (movementType == 2 && partner.IsDealer != 0)
            return BadRequest("Anyagfelhasználót kell választani.");

        // Felhasználó ellenőrzése
        var userExists = await _context.Users
            .AnyAsync(u => u.UserId == CurrentUserId &&
                           u.UserStatus == 1);

        if (!userExists)
            return BadRequest(
                "A felhasználó nem létezik vagy inaktív.");

        // Aktuális készlet kiszámítása
        var currentStock = await _context.Movements
            .Where(m => m.ItemNumber == dto.ItemNumber)
            .SumAsync(m => (long?)m.Quantity) ?? 0;

        // Kiadás ellenőrzése
        if (movementType == 2 &&
            dto.Quantity > currentStock)
        {
            return Conflict(new
            {
                message = "Nincs elegendő készlet.",
                availableStock = currentStock
            });
        }

        // Bevételezés pozitív, kiadás negatív
        short quantity = movementType == 1
            ? (short)dto.Quantity
            : (short)(-dto.Quantity);

        var movement = new Movement
        {
            ItemNumber = dto.ItemNumber,
            Quantity = quantity,
            MvmCode = movementType,
            PartnerId = dto.PartnerId,
            CreatedBy = CurrentUserId,
            CreatedAt = DateTime.UtcNow,
            Description = dto.Description
        };

        // Új mozgás mentése
        _context.Movements.Add(movement);

        await _context.SaveChangesAsync();
        await transaction.CommitAsync();

        return StatusCode(201, new
        {
            movement.TrId,
            movement.ItemNumber,
            movement.Quantity,
            movement.MvmCode,
            currentStock = currentStock + quantity
        });
    }

    // Készletkorrekció
    [Authorize(Roles = "1,2,3")]
    [HttpPost("correction")]
    public async Task<IActionResult> CorrectStock(
        CorrectionDto dto)
    {
        await using var transaction =
            await _context.Database.BeginTransactionAsync(
                IsolationLevel.Serializable);

        var product = await _context.Products
            .FindAsync(dto.ItemNumber);

        if (product == null)
            return NotFound("A termék nem található.");

        if (product.ProductStatus != 1)
            return BadRequest("A termék inaktív.");

        var partnerExists = await _context.Partners
            .AnyAsync(p => p.PartnerId == dto.PartnerId &&
                           p.PartnerStatus == 1);

        if (!partnerExists)
            return BadRequest("Érvénytelen partner.");

        var userExists = await _context.Users
            .AnyAsync(u => u.UserId == CurrentUserId &&
                           u.UserStatus == 1);

        if (!userExists)
            return BadRequest("Érvénytelen felhasználó.");

        var currentStock = await _context.Movements
            .Where(m => m.ItemNumber == dto.ItemNumber)
            .SumAsync(m => (long?)m.Quantity) ?? 0;

        var difference = dto.NewStock - currentStock;

        if (difference == 0)
            return BadRequest("Nincs készleteltérés.");

        if (difference < -32767 || difference > 32767)
            return BadRequest("Túl nagy készleteltérés.");

        var movement = new Movement
        {
            ItemNumber = dto.ItemNumber,
            Quantity = (short)difference,
            MvmCode = 3,
            PartnerId = dto.PartnerId,
            CreatedBy = CurrentUserId,
            CreatedAt = DateTime.UtcNow,
            Description = dto.Description
        };

        _context.Movements.Add(movement);

        await _context.SaveChangesAsync();
        await transaction.CommitAsync();

        return StatusCode(201, new
        {
            movement.TrId,
            oldStock = currentStock,
            correction = difference,
            newStock = dto.NewStock
        });
    }

    // Korábbi készletmozgás sztornózása
    [Authorize(Roles = "1,2")]
    [HttpPost("{id:int}/reverse")]
    public async Task<IActionResult> ReverseMovement(
        int id, ReversalDto dto)
    {
        await using var transaction =
            await _context.Database.BeginTransactionAsync(
                IsolationLevel.Serializable);

        var original = await _context.Movements
            .FindAsync(id);

        if (original == null)
            return NotFound("A mozgás nem található.");

        if (original.MvmCode == 4)
            return BadRequest(
                "Sztornó mozgás nem sztornózható.");

        var alreadyReversed = await _context.Movements
            .AnyAsync(m => m.OriginalMovementId == id);

        if (alreadyReversed)
            return Conflict(
                "Ezt a mozgást már sztornózták.");

        var userExists = await _context.Users
            .AnyAsync(u => u.UserId == CurrentUserId &&
                           u.UserStatus == 1);

        if (!userExists)
            return BadRequest("Érvénytelen felhasználó.");

        var currentStock = await _context.Movements
            .Where(m => m.ItemNumber == original.ItemNumber)
            .SumAsync(m => (long?)m.Quantity) ?? 0;

        var reverseQuantity = -(int)original.Quantity;

        if (reverseQuantity < short.MinValue ||
            reverseQuantity > short.MaxValue)
        {
            return BadRequest(
                "A sztornó mennyisége nem tárolható.");
        }

        if (currentStock + reverseQuantity < 0)
            return Conflict(
                "A sztornó negatív készletet eredményezne.");

        var reversal = new Movement
        {
            ItemNumber = original.ItemNumber,
            Quantity = (short)reverseQuantity,
            MvmCode = 4,
            PartnerId = original.PartnerId,
            CreatedBy = CurrentUserId,
            CreatedAt = DateTime.UtcNow,
            Description = dto.Description,
            OriginalMovementId = original.TrId
        };

        _context.Movements.Add(reversal);

        await _context.SaveChangesAsync();
        await transaction.CommitAsync();

        return StatusCode(201, new
        {
            reversal.TrId,
            reversal.OriginalMovementId,
            reversal.Quantity,
            currentStock = currentStock + reverseQuantity
        });
    }
}
