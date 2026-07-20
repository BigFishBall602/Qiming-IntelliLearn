package cn.qiming.intellilearn.config;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class MockInterviewPropertiesTest {

    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    @Test
    void realtimeTokenSecretHasNoInsecureDefaultAndIsRequired() {
        MockInterviewProperties properties = new MockInterviewProperties();

        assertNull(properties.getRealtimeTokenSecret());
        assertTrue(validator.validate(properties).stream()
                .anyMatch(violation -> "realtimeTokenSecret".equals(violation.getPropertyPath().toString())));
    }
}
