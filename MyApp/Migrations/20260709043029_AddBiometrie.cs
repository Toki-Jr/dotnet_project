using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MyApp.Migrations
{
    /// <inheritdoc />
    public partial class AddBiometrie : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "GabaritHash",
                table: "Biometries",
                newName: "AlgorithmeVersion");

            migrationBuilder.AddColumn<byte[]>(
                name: "GabaritChiffre",
                table: "Biometries",
                type: "bytea",
                nullable: false,
                defaultValue: new byte[0]);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "GabaritChiffre",
                table: "Biometries");

            migrationBuilder.RenameColumn(
                name: "AlgorithmeVersion",
                table: "Biometries",
                newName: "GabaritHash");
        }
    }
}
