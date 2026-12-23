using System;
using System.Collections.Generic;

namespace DepoApi.Models;

public partial class Partner
{
    public int PartnerId { get; set; }

    public string? PartnerName { get; set; }

    public string? PartnerEmail { get; set; }

    public DateTime CreatedDate { get; set; }

    public DateTime? ModifiedDate { get; set; }

    public sbyte PartnerStatus { get; set; }

    public short? UpdatedBy { get; set; }

    public sbyte IsDealer { get; set; }

    public virtual ICollection<Movement> Movements { get; set; } = new List<Movement>();
}
