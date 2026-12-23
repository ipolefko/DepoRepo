using System;
using System.Collections.Generic;

namespace DepoApi.Models;

public partial class User
{
    public int UserId { get; set; }

    public string UserName { get; set; } = null!;

    public string Password { get; set; } = null!;

    public string Salt { get; set; } = null!;

    public string FirstName { get; set; } = null!;

    public string LastName { get; set; } = null!;

    public string UserEmail { get; set; } = null!;

    public sbyte UserRole { get; set; }

    public sbyte UserStatus { get; set; }

    public DateTime? CreatedDate { get; set; }

    public DateTime? ModifiedDate { get; set; }

    public short? UpdatedBy { get; set; }

    public virtual ICollection<Movement> Movements { get; set; } = new List<Movement>();

    public virtual Userrole UserRoleNavigation { get; set; } = null!;
}
