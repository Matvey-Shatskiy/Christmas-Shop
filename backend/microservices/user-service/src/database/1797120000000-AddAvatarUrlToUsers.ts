import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddAvatarUrlToUsers1797120000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    if (!(await queryRunner.hasColumn('users', 'avatar_url'))) {
      await queryRunner.addColumn(
        'users',
        new TableColumn({
          name: 'avatar_url',
          type: 'varchar',
          isNullable: true,
        }),
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    if (await queryRunner.hasColumn('users', 'avatar_url')) {
      await queryRunner.dropColumn('users', 'avatar_url');
    }
  }
}
