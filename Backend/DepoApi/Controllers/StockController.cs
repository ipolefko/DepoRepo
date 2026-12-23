
using DepoApi.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DepoApi.Controllers;

[ApiController]
[Route("api/stock")]
public class StockController : ControllerBase
{
    private readonly AppDbContext _context;

    public StockController(AppDbContext context)
    {
        _context = context;
    }

    // Aktuális raktárkészlet
    [HttpGet]
    public async Task<IActionResult> GetStock(
        string? search = null,
        int? category = null,
        bool activeOnly = false,
        string sort = "name")
    {
        var query = _context.Products.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(search))
        {
            query = query.Where(p =>
                p.ProductName != null &&
                p.ProductName.Contains(search));
        }

        if (category.HasValue)
        {
            query = query.Where(p =>
                p.Category == category.Value);
        }

        if (activeOnly)
        {
            query = query.Where(p =>
                p.ProductStatus == 1);
        }

        var stockQuery = query.Select(p => new
        {
            p.ItemNumber,
            p.ProductName,
            p.UnitsOfMeasure,
            p.MinStockLevel,
            p.ProductStatus,
            p.Category,

            CurrentStock = _context.Movements
                .Where(m => m.ItemNumber == p.ItemNumber)
                .Sum(m => (long?)m.Quantity) ?? 0
        });

        var sortedQuery = sort switch
        {
            "stock" => stockQuery
                .OrderBy(p => p.CurrentStock),

            "itemNumber" => stockQuery
                .OrderBy(p => p.ItemNumber),

            _ => stockQuery
                .OrderBy(p => p.ProductName)
        };

        return Ok(await sortedQuery.ToListAsync());
    }

    // Egy adott termék aktuális készlete
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetItemStock(int id)
    {
        var product = await _context.Products
            .AsNoTracking()
            .Where(p => p.ItemNumber == id)
            .Select(p => new
            {
                p.ItemNumber,
                p.ProductName,
                p.UnitsOfMeasure,
                p.MinStockLevel,

                CurrentStock = _context.Movements
                    .Where(m => m.ItemNumber == id)
                    .Sum(m => (long?)m.Quantity) ?? 0
            })
            .FirstOrDefaultAsync();

        if (product == null)
            return NotFound("A termék nem található.");

        return Ok(product);
    }

    // Minimum készletszint alatti termékek
    [HttpGet("low")]
    public async Task<IActionResult> GetLowStock()
    {
        var products = await _context.Products
            .AsNoTracking()
            .Where(p => p.ProductStatus == 1)
            .Select(p => new
            {
                p.ItemNumber,
                p.ProductName,
                p.UnitsOfMeasure,
                p.MinStockLevel,

                CurrentStock = _context.Movements
                    .Where(m => m.ItemNumber == p.ItemNumber)
                    .Sum(m => (long?)m.Quantity) ?? 0
            })
            .Where(p => p.MinStockLevel.HasValue &&
                        p.CurrentStock < p.MinStockLevel.Value)
            .OrderBy(p => p.CurrentStock)
            .ToListAsync();

        return Ok(products);
    }
}
