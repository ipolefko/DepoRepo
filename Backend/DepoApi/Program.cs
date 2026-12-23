using DepoApi.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;
using DbUser = DepoApi.Models.User;
using Microsoft.OpenApi;


var builder = WebApplication.CreateBuilder(args);
var connectionString = builder.Configuration
    .GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException(
        "Hiányzik az adatbázis-kapcsolat!");

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseMySql(connectionString,
        ServerVersion.AutoDetect(connectionString)));

// Add services to the container.

builder.Services.AddControllers();
// Webes frontend csatlakozásának konfigurálása
var allowedOrigins = builder.Configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>() ?? Array.Empty<string>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        if (allowedOrigins.Length > 0)
        {
            policy.WithOrigins(allowedOrigins)
                  .AllowAnyHeader()
                  .AllowAnyMethod();
        }
    });
});
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.AddSecurityDefinition("Bearer",
        new OpenApiSecurityScheme
        {
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT",
            Description = "Add meg a bejelentkezéskor kapott JWT tokent."
        });

    options.AddSecurityRequirement(document =>
        new OpenApiSecurityRequirement
        {
            [new OpenApiSecuritySchemeReference(
                "Bearer", document)] = []
        });
});



var jwtKey = builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException(
        "Hiányzik a JWT titkos kulcs.");

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;

        options.TokenValidationParameters =
            new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidateAudience = true,
                ValidateLifetime = true,
                ValidateIssuerSigningKey = true,

                ValidIssuer = "DepoApi",
                ValidAudience = "DepoClient",

                IssuerSigningKey = new SymmetricSecurityKey(
                    Convert.FromBase64String(jwtKey)),

                NameClaimType = "name",
                RoleClaimType = "role",
                ClockSkew = TimeSpan.Zero
            };

        options.Events = new JwtBearerEvents
        {
            OnTokenValidated = async context =>
            {
                var idText = context.Principal?
                    .FindFirst("sub")?.Value;

                var role = context.Principal?
                    .FindFirst("role")?.Value;

                if (!int.TryParse(idText, out int id))
                {
                    context.Fail("Érvénytelen felhasználó.");
                    return;
                }

                var db = context.HttpContext.RequestServices
                    .GetRequiredService<AppDbContext>();

                var user = await db.Users
                    .AsNoTracking()
                    .FirstOrDefaultAsync(u =>
                        u.UserId == id &&
                        u.UserStatus == 1);

                if (user == null ||
                    user.UserRole.ToString() != role)
                {
                    context.Fail("Érvénytelen jogosultság.");
                }
            }
        };
    });

builder.Services.AddAuthorization(options =>
{
    options.FallbackPolicy =
        new AuthorizationPolicyBuilder()
            .RequireAuthenticatedUser()
            .Build();
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseRouting();
app.UseCors("FrontendPolicy");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();


if (app.Environment.IsDevelopment())
{
    var adminPassword =
        app.Configuration["BootstrapAdmin:Password"];

    if (!string.IsNullOrWhiteSpace(adminPassword) &&
        adminPassword.Length >= 12)
    {
        using var scope = app.Services.CreateScope();

        var db = scope.ServiceProvider
            .GetRequiredService<AppDbContext>();

        if (!await db.Users.AnyAsync(
            u => u.UserName == "depo_admin"))
        {
            var admin = new DbUser
            {
                UserName = "depo_admin",
                FirstName = "Depo",
                LastName = "Admin",
                UserEmail = "admin@example.com",
                UserRole = 1,
                UserStatus = 1,
                CreatedDate = DateTime.UtcNow,
                Salt = ""
            };

            var hasher = new PasswordHasher<DbUser>();

            admin.Password = hasher.HashPassword(
                admin, adminPassword);

            db.Users.Add(admin);
            await db.SaveChangesAsync();
        }
    }
}

app.Run();
