import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddCategoryColumnToCatalog1733070000000
    implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.addColumn(
            'catalog',
            new TableColumn({
                name: 'category',
                type: 'varchar',
                isNullable: true,
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn('catalog', 'category');
    }
}