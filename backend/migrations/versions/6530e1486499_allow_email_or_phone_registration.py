
"""Allow email or phone registration

Revision ID: 6530e1486499
Revises: 26f2271449f9
"""

from alembic import op
import sqlalchemy as sa


revision = '6530e1486499'
down_revision = '26f2271449f9'
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table('users', schema=None) as batch_op:
        batch_op.alter_column(
            'phone',
            existing_type=sa.VARCHAR(length=20),
            nullable=True
        )

        batch_op.create_check_constraint(
            'ck_users_email_or_phone',
            'email IS NOT NULL OR phone IS NOT NULL'
        )


def downgrade():
    with op.batch_alter_table('users', schema=None) as batch_op:
        batch_op.drop_constraint(
            'ck_users_email_or_phone',
            type_='check'
        )

        batch_op.alter_column(
            'phone',
            existing_type=sa.VARCHAR(length=20),
            nullable=False
        )
