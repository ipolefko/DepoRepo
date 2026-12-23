using System;
using System.Collections.Generic;

namespace DepoApi.Models;

public partial class Userrole
{
    public sbyte RoleId { get; set; }

    public string? RoleName { get; set; }

    public virtual ICollection<User> Users { get; set; } = new List<User>();
}
