select *
from {{ ref('stg_country_codes') }}
where country_code in ('US', 'CA')