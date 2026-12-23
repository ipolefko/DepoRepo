using System;
using System.Collections.Generic;

namespace DepoApi.Models;

public partial class Movement
{
    public int TrId { get; set; }
    [System.ComponentModel.DataAnnotations.Schema.Column("OriginalMovementID")]
    public int? OriginalMovementId { get; set; }

    public int ItemNumber { get; set; }

    public short Quantity { get; set; }

    public sbyte MvmCode { get; set; }

    public DateTime CreatedAt { get; set; }

    public string? Description { get; set; }

    public int PartnerId { get; set; }

    public int CreatedBy { get; set; }

    public virtual User CreatedByNavigation { get; set; } = null!;

    public virtual Product ItemNumberNavigation { get; set; } = null!;

    public virtual Mvmcode MvmCodeNavigation { get; set; } = null!;

    public virtual Partner Partner { get; set; } = null!;
}
