<?php
/**
 * Ready-made design templates for the block and the Elementor widget.
 *
 * @package multi-builder-slider
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class MBS_Design_Presets {

	/**
	 * Templates and the block attributes each template starts with.
	 */
	public static function get_presets() {
		return array(
			'clean' => array(
				'label'       => __( 'Clean Overlay', 'multi-builder-slider' ),
				'description' => __( 'Dark gradient, centered white text, and a light pill button.', 'multi-builder-slider' ),
				'attributes'  => array(
					'color'         => '#ffffff',
					'arrowColor'    => '#ffffff',
					'textAlign'     => 'center',
					'verticalAlign' => 'center',
					'fontSize'      => '',
				),
			),
			'left'  => array(
				'label'       => __( 'Left Showcase', 'multi-builder-slider' ),
				'description' => __( 'Left-aligned text on a side gradient with a warm accent button.', 'multi-builder-slider' ),
				'attributes'  => array(
					'color'         => '#ffffff',
					'arrowColor'    => '#ffffff',
					'textAlign'     => 'flex-start',
					'verticalAlign' => 'center',
					'fontSize'      => '',
				),
			),
			'light' => array(
				'label'       => __( 'Light Footer', 'multi-builder-slider' ),
				'description' => __( 'White fade at the bottom with dark text and a dark button.', 'multi-builder-slider' ),
				'attributes'  => array(
					'color'         => '#111827',
					'arrowColor'    => '#111827',
					'textAlign'     => 'center',
					'verticalAlign' => 'flex-end',
					'fontSize'      => '',
				),
			),
			'bold'  => array(
				'label'       => __( 'Bold Center', 'multi-builder-slider' ),
				'description' => __( 'Large uppercase title, red accent line, and an outlined button.', 'multi-builder-slider' ),
				'attributes'  => array(
					'color'         => '#ffffff',
					'arrowColor'    => '#ffffff',
					'textAlign'     => 'center',
					'verticalAlign' => 'center',
					'fontSize'      => '',
				),
			),
		);
	}

	/**
	 * Return a valid template key, or an empty string.
	 */
	public static function get_valid_key( $key ) {
		$key = is_string( $key ) ? sanitize_key( $key ) : '';
		return array_key_exists( $key, self::get_presets() ) ? $key : '';
	}
}
