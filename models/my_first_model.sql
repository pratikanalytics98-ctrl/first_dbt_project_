{{ config(materialized='table') }}

select 1 as id, 'Hello World' as message