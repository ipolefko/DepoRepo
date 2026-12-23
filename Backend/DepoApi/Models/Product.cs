using System;
using System.Collections.Generic;

namespace DepoApi.Models;

public partial class Product
{
    public int ItemNumber { get; set; }

    public string? ProductName { get; set; }

    public string? UnitsOfMeasure { get; set; }

    public int? MinStockLevel { get; set; }

    public sbyte ProductStatus { get; set; }

    public int Category { get; set; }

    public virtual Prdcategory CategoryNavigation { get; set; } = null!;

    public virtual ICollection<Movement> Movements { get; set; } = new List<Movement>();
}
