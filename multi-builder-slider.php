<?php
/**
 * Plugin Name:       Multi Builder Slider
 * Description:       This plugin allows you to easily create and manage image sliders within your content. With a simple, intuitive interface, this block enables you to display multiple images.
 * Requires at least: 6.4
 * Requires PHP:      7.4
 * Version:           1.1.0
 * Plugin URI:        https://craftedbyaman.rf.gd/
 * Author:            sahniaman94
 * Author URI:        https://craftedbyaman.rf.gd/
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       multi-builder-slider
 *
 * @package           multi-builder-slider
 */

/*
This program is free software; you can redistribute it and/or modify
it under the terms of the GNU General Public License, version 2, as
published by the Free Software Foundation.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with this program; if not, write to the Free Software
Foundation, Inc., 51 Franklin St, Fifth Floor, Boston, MA  02110-1301  USA
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

define( 'ELEMENTOR_AIOS_SLIDER', __FILE__ );
define( 'MBS_VERSION', '1.1.0' );

require_once __DIR__ . '/includes/class-mbs-design-presets.php';
require_once __DIR__ . '/includes/class-mbs-dynamic-source.php';
require_once __DIR__ . '/includes/render.php';

/**
 * Register block assets and the block type from the plugin root.
 *
 * The block now loads its source files directly. No build step is needed.
 */
function mbs_register_block() {
	$plugin_url = plugin_dir_url( __FILE__ );
	$plugin_dir = plugin_dir_path( __FILE__ );

	wp_register_style( 'mbs-swiper', $plugin_url . 'assets/vendor/swiper/swiper.min.css', array(), '11.2.3' );
	wp_register_script( 'mbs-swiper', $plugin_url . 'assets/vendor/swiper/swiper-bundle.min.js', array(), '11.2.3', true );

	wp_register_style( 'mbs-presets', $plugin_url . 'assets/css/presets.css', array(), MBS_VERSION );
	wp_register_style( 'mbs-style', $plugin_url . 'assets/css/style.css', array( 'mbs-swiper' ), MBS_VERSION );
	wp_register_style( 'mbs-editor-style', $plugin_url . 'assets/css/editor.css', array( 'mbs-swiper', 'mbs-style' ), MBS_VERSION );

	wp_register_script(
		'mbs-editor',
		$plugin_url . 'assets/js/editor.js',
		array( 'wp-blocks', 'wp-element', 'wp-components', 'wp-block-editor', 'wp-i18n', 'wp-api-fetch', 'mbs-swiper' ),
		MBS_VERSION,
		true
	);
	wp_register_script( 'mbs-view', $plugin_url . 'assets/js/view.js', array( 'mbs-swiper' ), MBS_VERSION, true );

	wp_set_script_translations( 'mbs-editor', 'multi-builder-slider', $plugin_dir . 'languages' );

	wp_add_inline_script(
		'mbs-editor',
		'window.multiBuilderSliderData = ' . wp_json_encode(
			array(
				'placeholderImage'   => $plugin_url . 'images/placeholder-image.webp',
				'defaultSlideImages' => MBS_Dynamic_Source::get_default_images(),
				'restUrl'            => esc_url_raw( rest_url( 'mbs/v1/slides' ) ),
				'restNonce'          => wp_create_nonce( 'wp_rest' ),
				'postTypes'          => MBS_Dynamic_Source::get_post_type_options(),
				'woocommerceActive'  => MBS_Dynamic_Source::is_woocommerce_active(),
				'presets'            => MBS_Design_Presets::get_presets(),
			)
		) . ';',
		'before'
	);

	register_block_type( __DIR__, array( 'render_callback' => 'mbs_render_block' ) );
}
add_action( 'init', 'mbs_register_block', 5 );
add_action( 'rest_api_init', 'mbs_register_rest_routes' );

/**
 * Load the Elementor widget integration. Elementor is optional; the block works without it.
 */
require_once plugin_dir_path( ELEMENTOR_AIOS_SLIDER ) . 'elementor-widgets/widget-register-settings/activate-widget.php';
