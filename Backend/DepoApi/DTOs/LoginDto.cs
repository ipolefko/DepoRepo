using System.ComponentModel.DataAnnotations;

namespace DepoApi.DTOs;

public class LoginDto
{
    [Required]
    [MaxLength(50)]
    public string UserName { get; set; } = "";

    [Required]
    [MaxLength(256)]
    public string Password { get; set; } = "";
}