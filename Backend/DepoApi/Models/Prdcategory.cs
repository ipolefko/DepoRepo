using System;
using System.Collections.Generic;

namespace DepoApi.Models;

public partial class Prdcategory
{
    public int PrdCategoryId { get; set; }

    public string? ProductCategory { get; set; }

    public virtual ICollection<Product> Products { get; set; } = new List<Product>();
}
