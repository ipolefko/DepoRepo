using System.ComponentModel.DataAnnotations;

namespace DepoApi.DTOs;

public class PartnerDto
{
    [Required]
    [MaxLength(150)]
    public string PartnerName { get; set; } = "";

    [EmailAddress]
    [MaxLength(100)]
    public string? PartnerEmail { get; set; }

    [Range(0, 1)]
    public sbyte IsDealer { get; set; }
}