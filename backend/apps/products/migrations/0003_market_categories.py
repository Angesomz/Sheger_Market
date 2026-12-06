from django.db import migrations


def add_market_categories(apps, schema_editor):
    category = apps.get_model('products', 'Category')
    for name in ('Vegetables', 'Fruit', 'Grains', 'Coffee', 'Honey', 'Dairy and eggs', 'Herbs and spices'):
        category.objects.using(schema_editor.connection.alias).get_or_create(name=name)


class Migration(migrations.Migration):
    dependencies = [('products', '0002_initial')]
    operations = [migrations.RunPython(add_market_categories, migrations.RunPython.noop)]
