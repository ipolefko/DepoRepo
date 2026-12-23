using System.ComponentModel.DataAnnotations;

namespace DepoApi.DTOs;

public class MovementDto
{
    [Range(1, int.MaxValue)]
    public int ItemNumber { get; set; }

    [Range(1, 32767)]
    public int Quantity { get; set; }

    [Range(1, int.MaxValue)]
    public int PartnerId { get; set; }

    [Range(1, int.MaxValue)]
    public int UserId { get; set; }

    [MaxLength(255)]
    public string? Description { get; set; }
}