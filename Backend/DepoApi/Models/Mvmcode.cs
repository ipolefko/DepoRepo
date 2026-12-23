using System;
using System.Collections.Generic;

namespace DepoApi.Models;

public partial class Mvmcode
{
    public sbyte MovementCode { get; set; }

    public string MovementType { get; set; } = null!;

    public virtual ICollection<Movement> Movements { get; set; } = new List<Movement>();
}
