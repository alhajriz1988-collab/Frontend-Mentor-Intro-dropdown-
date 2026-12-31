using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Snap.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddBoard : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "Position",
                table: "Tasks",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "Status",
                table: "Tasks",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "Todo");

            // ننقل حالة المهام الحالية ونرقّمها داخل كل عمود، ثم نحذف العمود القديم.
            // EF Core ولّد الحذف أولًا، وكان ذلك سيضيّع الحالة.
            migrationBuilder.Sql("UPDATE Tasks SET Status = 'Done' WHERE IsDone = 1");
            migrationBuilder.Sql(
                """
                WITH Ordered AS (
                    SELECT Position,
                           ROW_NUMBER() OVER (PARTITION BY ProjectId, Status ORDER BY Id) - 1 AS NewPosition
                    FROM Tasks
                )
                UPDATE Ordered SET Position = NewPosition
                """);

            migrationBuilder.DropColumn(
                name: "IsDone",
                table: "Tasks");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "IsDone",
                table: "Tasks",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.Sql("UPDATE Tasks SET IsDone = 1 WHERE Status = 'Done'");

            migrationBuilder.DropColumn(
                name: "Position",
                table: "Tasks");

            migrationBuilder.DropColumn(
                name: "Status",
                table: "Tasks");
        }
    }
}
