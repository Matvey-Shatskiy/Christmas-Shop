import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddCreatedByColumnToCatalog1733080000000
    implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.addColumn(
            'catalog',
            new TableColumn({
                name: 'created_by',
                type: 'varchar',
                isNullable: true,
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn('catalog', 'createdBy');
    }
}