<?php
/**
 * GSC WordPress setup for Opportunities CPT + ACF fields.
 *
 * How to use:
 * 1. Copy this file's content into your active WordPress theme's functions.php
 *    (or include it from there).
 * 2. Make sure the ACF plugin is installed and active.
 * 3. After adding this code, visit Settings -> Permalinks and click Save Changes once.
 */

if (!defined('ABSPATH')) {
    exit;
}

/**
 * Change this to 'opportunity' if you prefer singular slug.
 */
if (!defined('GSC_OPPORTUNITIES_POST_TYPE')) {
    define('GSC_OPPORTUNITIES_POST_TYPE', 'opportunities');
}

/**
 * Register Opportunities custom post type with REST support.
 */
add_action('init', 'gsc_register_opportunities_cpt');
function gsc_register_opportunities_cpt() {
    $labels = array(
        'name'                  => __('Opportunities', 'gsc'),
        'singular_name'         => __('Opportunity', 'gsc'),
        'menu_name'             => __('Opportunities', 'gsc'),
        'name_admin_bar'        => __('Opportunity', 'gsc'),
        'add_new'               => __('Add New', 'gsc'),
        'add_new_item'          => __('Add New Opportunity', 'gsc'),
        'new_item'              => __('New Opportunity', 'gsc'),
        'edit_item'             => __('Edit Opportunity', 'gsc'),
        'view_item'             => __('View Opportunity', 'gsc'),
        'all_items'             => __('All Opportunities', 'gsc'),
        'search_items'          => __('Search Opportunities', 'gsc'),
        'not_found'             => __('No opportunities found.', 'gsc'),
        'not_found_in_trash'    => __('No opportunities found in Trash.', 'gsc'),
        'featured_image'        => __('Opportunity Image', 'gsc'),
        'set_featured_image'    => __('Set opportunity image', 'gsc'),
        'remove_featured_image' => __('Remove opportunity image', 'gsc'),
    );

    register_post_type(
        GSC_OPPORTUNITIES_POST_TYPE,
        array(
            'labels'             => $labels,
            'public'             => true,
            'show_ui'            => true,
            'show_in_menu'       => true,
            'show_in_rest'       => true,
            'rest_base'          => GSC_OPPORTUNITIES_POST_TYPE,
            'menu_icon'          => 'dashicons-awards',
            'has_archive'        => true,
            'rewrite'            => array(
                'slug'       => 'opportunities',
                'with_front' => false,
            ),
            'supports'           => array('title', 'editor', 'excerpt', 'thumbnail', 'revisions'),
            'taxonomies'         => array('category'),
            'publicly_queryable' => true,
            'exclude_from_search'=> false,
        )
    );
}

/**
 * Register meta fields for REST API (available under `meta` in wp/v2 responses).
 * This helps headless setups and works even without ACF REST add-ons.
 */
add_action('init', 'gsc_register_opportunity_meta_for_rest');
function gsc_register_opportunity_meta_for_rest() {
    $meta_map = array(
        'type'         => 'string',
        'organization' => 'string',
        'deadline'     => 'string',
        'external_url' => 'string',
    );

    foreach ($meta_map as $meta_key => $meta_type) {
        register_post_meta(
            GSC_OPPORTUNITIES_POST_TYPE,
            $meta_key,
            array(
                'type'              => $meta_type,
                'single'            => true,
                'show_in_rest'      => true,
                'sanitize_callback' => ($meta_key === 'external_url') ? 'esc_url_raw' : 'sanitize_text_field',
                'auth_callback'     => '__return_true',
            )
        );
    }
}

/**
 * Register ACF fields programmatically.
 * Requires ACF plugin.
 */
add_action('acf/init', 'gsc_register_opportunity_acf_fields');
function gsc_register_opportunity_acf_fields() {
    if (!function_exists('acf_add_local_field_group')) {
        return;
    }

    acf_add_local_field_group(
        array(
            'key'                   => 'group_gsc_opportunity_fields',
            'title'                 => 'Opportunity Details',
            'show_in_rest'          => 1,
            'fields'                => array(
                array(
                    'key'           => 'field_gsc_type',
                    'label'         => 'Type',
                    'name'          => 'type',
                    'type'          => 'select',
                    'instructions'  => 'Select the opportunity type used for frontend filtering.',
                    'required'      => 1,
                    'choices'       => array(
                        'Scholarship' => 'Scholarship',
                        'Conference'  => 'Conference',
                        'Fellowship'  => 'Fellowship',
                        'Course'      => 'Course',
                        'Internship'  => 'Internship',
                        'Exchange'    => 'Exchange',
                        'Other'       => 'Other',
                    ),
                    'default_value' => 'Scholarship',
                    'return_format' => 'value',
                    'ui'            => 1,
                ),
                array(
                    'key'           => 'field_gsc_organization',
                    'label'         => 'Organization',
                    'name'          => 'organization',
                    'type'          => 'text',
                    'instructions'  => 'Example: UNESCO, UK FCDO, World Bank.',
                    'required'      => 1,
                    'placeholder'   => 'Organization name',
                    'maxlength'     => 180,
                ),
                array(
                    'key'           => 'field_gsc_deadline',
                    'label'         => 'Deadline',
                    'name'          => 'deadline',
                    'type'          => 'date_picker',
                    'instructions'  => 'Application deadline date.',
                    'required'      => 0,
                    'display_format'=> 'F j, Y',
                    'return_format' => 'Y-m-d',
                    'first_day'     => 1,
                ),
                array(
                    'key'           => 'field_gsc_external_url',
                    'label'         => 'External URL',
                    'name'          => 'external_url',
                    'type'          => 'url',
                    'instructions'  => 'Optional direct link for apply/read-more.',
                    'required'      => 0,
                    'placeholder'   => 'https://example.com/opportunity',
                ),
            ),
            'location'              => array(
                array(
                    array(
                        'param'    => 'post_type',
                        'operator' => '==',
                        'value'    => GSC_OPPORTUNITIES_POST_TYPE,
                    ),
                ),
            ),
            'position'              => 'normal',
            'style'                 => 'default',
            'active'                => true,
            'description'           => 'Structured fields used by GSC frontend.',
        )
    );
}

