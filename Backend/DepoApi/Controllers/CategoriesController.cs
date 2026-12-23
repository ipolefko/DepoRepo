using DepoApi.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DepoApi.Controllers;

[ApiController]
[Route("api/categories")]
public class CategoriesController : ControllerBase
{
    private readonly AppDbContext _context;

    public CategoriesController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetCategories()
    {
        var categories = await _context.Prdcategories
            .AsNoTracking()
            .Select(c => new
            {
                c.PrdCategoryId,
                c.ProductCategory
            })
            .OrderBy(c => c.ProductCategory)
            .ToListAsync();

        return Ok(categories);
    }
}