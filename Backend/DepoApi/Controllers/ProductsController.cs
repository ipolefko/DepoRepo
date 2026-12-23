
using DepoApi.Data;
using DepoApi.Models;
using DepoApi.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;

namespace DepoApi.Controllers;

[ApiController]
[Route("api/products")]
public class ProductsController : ControllerBase
{
    private readonly AppDbContext _context;

    public ProductsController(AppDbContext context)
    {
        _context = context;
    }

    // Összes termék lekérése
    [HttpGet]
    public async Task<IActionResult> GetProducts()
    {
        var products = await _context.Products
            .AsNoTracking()
            .Select(p => new
            {
                p.ItemNumber,
                p.ProductName,
                p.UnitsOfMeasure,
                p.MinStockLevel,
                p.ProductStatus,
                p.Category
            })
            .ToListAsync();

        return Ok(products);
    }

    // Egyetlen termék lekérése
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetProduct(int id)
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
                p.ProductStatus,
                p.Category
            })
            .FirstOrDefaultAsync();

        if (product == null)
            return NotFound("A termék nem található.");

        return Ok(product);
    }

    // Termék keresése név alapján
    [HttpGet("search")]
    public async Task<IActionResult> SearchProducts(string name)
    {
        var products = await _context.Products
            .AsNoTracking()
            .Where(p => p.ProductName != null &&
                        p.ProductName.Contains(name))
            .Select(p => new
            {
                p.ItemNumber,
                p.ProductName,
                p.UnitsOfMeasure,
                p.MinStockLevel,
                p.ProductStatus,
                p.Category
            })
            .ToListAsync();

        return Ok(products);
    }

    // Új termék létrehozása
    [Authorize(Roles = "1,2")]
    [HttpPost]
    public async Task<IActionResult> CreateProduct(
        ProductCreateDto dto)
    {
        if (await _context.Products.AnyAsync(
            p => p.ItemNumber == dto.ItemNumber))
        {
            return Conflict("Ez a cikkszám már létezik.");
        }

        if (!await CategoryExists(dto.Category))
            return BadRequest("Nem létező kategória.");

        var product = new Product
        {
            ItemNumber = dto.ItemNumber,
            ProductName = dto.ProductName,
            UnitsOfMeasure = dto.UnitsOfMeasure,
            MinStockLevel = dto.MinStockLevel,
            ProductStatus = 1,
            Category = dto.Category
        };

        _context.Products.Add(product);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetProduct),
            new { id = product.ItemNumber },
            new
            {
                product.ItemNumber,
                product.ProductName,
                product.UnitsOfMeasure,
                product.MinStockLevel,
                product.ProductStatus,
                product.Category
            });
    }

    // Termék módosítása
    [Authorize(Roles = "1,2")]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateProduct(
        int id, ProductDto dto)
    {
        var product = await _context.Products.FindAsync(id);

        if (product == null)
            return NotFound("A termék nem található.");

        if (!await CategoryExists(dto.Category))
            return BadRequest("Nem létező kategória.");

        product.ProductName = dto.ProductName;
        product.UnitsOfMeasure = dto.UnitsOfMeasure;
        product.MinStockLevel = dto.MinStockLevel;
        product.Category = dto.Category;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    // Termék aktiválása vagy inaktiválása
    [Authorize(Roles = "1,2")]
    [HttpPatch("{id:int}/status")]
    public async Task<IActionResult> ChangeStatus(
        int id, [FromQuery] bool active)
    {
        var product = await _context.Products.FindAsync(id);

        if (product == null)
            return NotFound("A termék nem található.");

        product.ProductStatus = active ? (sbyte)1 : (sbyte)0;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    // Kategória ellenőrzése
    private async Task<bool> CategoryExists(int id)
    {
        return await _context.Prdcategories
            .AnyAsync(c => c.PrdCategoryId == id);
    }
}
