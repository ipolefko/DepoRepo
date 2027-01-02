using System.ComponentModel.DataAnnotations;

namespace DepoApi.DTOs;

public class UserDto
{
    [Required]
    [MaxLength(50)]
    public string UserName { get; set; } = "";

    [Required]
    [MaxLength(50)]
    public string FirstName { get; set; } = "";

    [Required]
    [MaxLength(50)]
    public string LastName { get; set; } = "";

    [Required]
    [EmailAddress]
    [MaxLength(100)]
    public string UserEmail { get; set; } = "";

    [Range(1, 4)]
    public sbyte UserRole { get; set; }
}

public class PasswordChangeDto
{
    [Required]
    [MinLength(12)]
    [MaxLength(256)]
    public string Password { get; set; } = "";
}

public class UserCreateDto : UserDto
{
    [Required]
    [MinLength(12)]
    [MaxLength(256)]
    public string Password { get; set; } = "";
}
