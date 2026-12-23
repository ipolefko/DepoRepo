using System.ComponentModel.DataAnnotations;

namespace DepoApi.DTOs;

public class CorrectionDto
{
    [Range(1, int.MaxValue)]
    public int ItemNumber { get; set; }

    [Range(0, int.MaxValue)]
    public int NewStock { get; set; }

    [Range(1, int.MaxValue)]
    public int PartnerId { get; set; }

    [Range(1, int.MaxValue)]
    public int UserId { get; set; }

    [Required]
    [MaxLength(255)]
    public string Description { get; set; } = "";
}

public class ReversalDto
{
    [Range(1, int.MaxValue)]
    public int UserId { get; set; }

    [Required]
    [MaxLength(255)]
    public string Description { get; set; } = "";
}