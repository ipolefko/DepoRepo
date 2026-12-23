using System.ComponentModel.DataAnnotations;

namespace DepoApi.DTOs;

public class ProductDto
{
    [Required]
    [MaxLength(255)]
    public string ProductName { get; set; } = "";

    [Required]
    [MaxLength(6)]
    public string UnitsOfMeasure { get; set; } = "";

    [Range(0, int.MaxValue)]
    public int MinStockLevel { get; set; }

    [Range(1, int.MaxValue)]
    public int Category { get; set; }
}

public class ProductCreateDto : ProductDto
{
    [Range(1, int.MaxValue)]
    public int ItemNumber { get; set; }
}